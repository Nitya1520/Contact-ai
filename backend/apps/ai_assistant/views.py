from django.db import models
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListCreateAPIView, RetrieveDestroyAPIView, ListAPIView
from apps.contacts.models import Contact
from apps.contacts.serializers import ContactSerializer
from .models import ChatSession, ChatMessage
from .serializers import ChatSessionSerializer, ChatMessageSerializer
from .services import GeminiService

class ChatSessionListCreateView(ListCreateAPIView):
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatSession.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ChatSessionRetrieveDestroyView(RetrieveDestroyAPIView):
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatSession.objects.filter(user=self.request.user)

class ChatMessageListView(ListAPIView):
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        session_id = self.kwargs.get('session_id')
        # Ensure session belongs to user
        session = ChatSession.objects.filter(user=self.request.user, id=session_id).first()
        if not session:
            return ChatMessage.objects.none()
        return ChatMessage.objects.filter(session=session)

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers

class AIChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        request=inline_serializer(
            name='AIChatRequest',
            fields={
                'message': serializers.CharField(help_text='Natural language contact query or chat prompt'),
                'session_id': serializers.IntegerField(required=False, allow_null=True, help_text='Optional chat session ID'),
            }
        ),
        responses={200: inline_serializer(
            name='AIChatResponse',
            fields={
                'session_id': serializers.IntegerField(),
                'session_title': serializers.CharField(),
                'message': ChatMessageSerializer(),
                'contacts': ContactSerializer(many=True),
            }
        )}
    )
    def post(self, request):
        user = request.user
        session_id = request.data.get('session_id')
        message_content = request.data.get('message', '').strip()

        if not message_content:
            return Response({"error": "Message content is required."}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Retrieve or create session
        if session_id:
            session = ChatSession.objects.filter(user=user, id=session_id).first()
            if not session:
                return Response({"error": "Chat session not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            # Create a session automatically with a default title based on message snippet
            title = message_content[:40] + ("..." if len(message_content) > 40 else "")
            session = ChatSession.objects.create(user=user, title=title)

        # 2. Save user message to database
        ChatMessage.objects.create(session=session, role='user', content=message_content)

        # 3. Call Gemini NLP Intent Parser with history context
        recent_messages = ChatMessage.objects.filter(session=session).order_by('-created_at')[:4]
        history_list = []
        for msg in reversed(recent_messages):
            role_name = "User" if msg.role == 'user' else "AI assistant"
            history_list.append(f"{role_name}: {msg.content}")
        history_context = "\n".join(history_list)

        nlp_data = GeminiService.parse_nlp_query(message_content, history_context, user=user)
        intent = nlp_data.get('intent', 'general_chat')
        filters = nlp_data.get('filters', {})

        contacts_list = []
        ai_response_text = ""

        # Check if user query is a request for details of the previously searched contact(s)
        is_details_request = any(w in message_content.lower() for w in ['detail', 'info', 'phone', 'email', 'more about', 'who is', 'contact'])
        
        # If user asks for details and we have a previous message containing contacts in this session:
        if is_details_request and (intent == 'general_chat' or not filters):
            last_msg_with_contacts = ChatMessage.objects.filter(
                session=session,
                role='ai'
            ).annotate(num_contacts=models.Count('contacts')).filter(num_contacts__gt=0).order_by('-created_at').first()
            
            if last_msg_with_contacts:
                contacts_list = list(last_msg_with_contacts.contacts.all())
                if contacts_list:
                    intent = 'search_contacts'
                    contact = contacts_list[0]
                    ai_response_text = (
                        f"Here are the details for **{contact.name}**:\n\n"
                        f"- **Designation**: {contact.designation or 'N/A'}\n"
                        f"- **Company**: {contact.company or 'N/A'}\n"
                        f"- **Email**: {contact.email or 'N/A'}\n"
                        f"- **Phone**: {contact.phone_number or 'N/A'}\n"
                        f"- **Notes**: {contact.notes or 'No notes available'}"
                    )

        # 4. Handle Search Intent
        if intent == 'search_contacts' and not ai_response_text:
            queryset = Contact.objects.filter(user=user)
            
            # Map filters dynamically to ORM operations
            name = filters.get('name')
            if name:
                queryset = queryset.filter(name__icontains=name)
                
            designation = filters.get('designation')
            if designation:
                queryset = queryset.filter(designation__icontains=designation)
                
            company = filters.get('company')
            if company:
                queryset = queryset.filter(company__icontains=company)
                
            phone = filters.get('phone_number')
            if phone:
                queryset = queryset.filter(phone_number__icontains=phone)

            notes = filters.get('notes')
            if notes:
                queryset = queryset.filter(
                    models.Q(notes__icontains=notes) |
                    models.Q(tags__icontains=notes)
                )

            tag = filters.get('tag')
            if tag:
                # Query inside JSON list (cross-database compatible)
                queryset = queryset.filter(tags__icontains=tag)

            contacts_list = list(queryset[:10])  # limit results in chat bubble to top 10
            
            if len(contacts_list) > 0:
                ai_response_text = f"I found {len(contacts_list)} matching contact(s) in your directory based on your query:"
            else:
                ai_response_text = "I processed your contact search query, but couldn't find any matching connections in your database."

        # 5. Handle General Chat Intent
        elif not ai_response_text:
            # Generate a conversational template response
            ai_response_text = (
                f"Hello! I am ContactAI's NLP assistant. I can parse search requests like "
                f"'Find Raj Patel', 'List managers', or 'Show developers at Google'.\n\n"
                f"How else can I help you manage your contacts today?"
            )

        # 6. Save AI message to database
        ai_message = ChatMessage.objects.create(
            session=session,
            role='ai',
            content=ai_response_text
        )
        if contacts_list:
            ai_message.contacts.add(*contacts_list)

        # 7. Serialize contacts
        contacts_serialized = ContactSerializer(contacts_list, many=True).data

        return Response({
            "session_id": session.id,
            "session_title": session.title,
            "message": ChatMessageSerializer(ai_message).data,
            "contacts": contacts_serialized
        }, status=status.HTTP_200_OK)
