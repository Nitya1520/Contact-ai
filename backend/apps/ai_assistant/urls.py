from django.urls import path
from .views import AIChatView, ChatSessionListCreateView, ChatSessionRetrieveDestroyView, ChatMessageListView

urlpatterns = [
    path('', AIChatView.as_view(), name='ai_chat'),
    path('sessions/', ChatSessionListCreateView.as_view(), name='chat_sessions'),
    path('sessions/<int:pk>/', ChatSessionRetrieveDestroyView.as_view(), name='chat_session_detail'),
    path('messages/<int:session_id>/', ChatMessageListView.as_view(), name='chat_messages_list'),
]
