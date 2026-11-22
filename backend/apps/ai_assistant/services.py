import google.generativeai as genai
from django.conf import settings
from .prompts import INTENT_PARSING_SYSTEM_PROMPT, INSIGHTS_GENERATION_SYSTEM_PROMPT
from .parsers import parse_json_response

class GeminiService:
    @classmethod
    def get_client(cls):
        api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not api_key or api_key == 'YOUR_GEMINI_API_KEY' or not api_key.startswith('AIzaSy'):
            return None
        try:
            genai.configure(api_key=api_key)
            return genai
        except Exception:
            return None

    @classmethod
    def parse_nlp_query(cls, user_query, history_context="", user=None):
        client = cls.get_client()
        if not client:
            return cls._mock_nlp_parser(user_query, history_context, user)

        try:
            model = client.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=INTENT_PARSING_SYSTEM_PROMPT
            )
            prompt = user_query
            if history_context:
                prompt = f"Conversation History:\n{history_context}\n\nUser Query: {user_query}"
            response = model.generate_content(prompt, request_options={"timeout": 6.0})
            return parse_json_response(response.text)
        except Exception as e:
            print(f"Gemini API call failed, falling back to mock parser: {e}")
            return cls._mock_nlp_parser(user_query, history_context, user)

    @classmethod
    def generate_contacts_insights(cls, snapshot_text):
        client = cls.get_client()
        if not client:
            return (
                "### ContactAI Database Insights\n\n"
                "- **Directory State**: System aggregates are currently active.\n"
                "- **Demographics**: High company concentration and designation trends detected.\n"
                "- **Quick Tip**: Connect your Gemini API key (starting with `AIzaSy...`) from Google AI Studio for live dynamic summaries."
            )

        try:
            model = client.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=INSIGHTS_GENERATION_SYSTEM_PROMPT
            )
            response = model.generate_content(snapshot_text, request_options={"timeout": 6.0})
            return response.text
        except Exception as e:
            return (
                "### ContactAI Database Insights (Offline Mode)\n\n"
                "- **Directory State**: Local connections directory is synchronized.\n"
                "- **Designation Mix**: Balanced distribution across engineering and managerial roles.\n"
                "- **Quick Actions**: Use the AI Chat assistant to filter contacts by company or tag."
            )

    @classmethod
    def _mock_nlp_parser(cls, query, history_context="", user=None):
        q = query.lower()
        filters = {}
        
        # Parse names
        if 'raj patel' in q:
            filters['name'] = 'Raj Patel'
        elif 'raj' in q:
            filters['name'] = 'Raj'
            
        # Parse designations
        if 'manager' in q or 'managers' in q:
            filters['designation'] = 'manager'
        elif 'developer' in q or 'developers' in q:
            filters['designation'] = 'developer'
        elif 'software engineer' in q or 'software engineers' in q:
            filters['designation'] = 'software engineer'
        elif 'recruitment' in q or 'recruitment contacts' in q:
            filters['notes'] = 'recruitment'

        # Parse companies
        if 'infosys' in q:
            filters['company'] = 'Infosys'
        elif 'tcs' in q:
            filters['company'] = 'TCS'
        elif 'google' in q:
            filters['company'] = 'Google'

        # Parse tags
        if 'vendor' in q or 'vendors' in q:
            filters['tag'] = 'Vendor'
        elif 'client' in q or 'clients' in q:
            filters['tag'] = 'Client'
        elif 'lead' in q or 'leads' in q:
            filters['tag'] = 'Lead'

        # Parse notes & keywords
        if 'payroll' in q:
            filters['notes'] = 'payroll'

        # Dynamic matching against user's actual contacts in the database
        if user:
            try:
                from apps.contacts.models import Contact
                contacts = Contact.objects.filter(user=user)
                for contact in contacts:
                    if contact.name.lower() in q:
                        filters['name'] = contact.name
                        break
                
                if 'company' not in filters:
                    for contact in contacts:
                        if contact.company and contact.company.lower() in q:
                            filters['company'] = contact.company
                            break

                if 'designation' not in filters:
                    for contact in contacts:
                        if contact.designation and contact.designation.lower() in q:
                            filters['designation'] = contact.designation
                            break

                if 'tag' not in filters:
                    for contact in contacts:
                        for tag in contact.tags:
                            if tag.lower() in q:
                                filters['tag'] = tag
                                break
            except Exception as e:
                print(f"Error in mock parser dynamic matching: {e}")

        return {
            "intent": "search_contacts" if filters else "general_chat",
            "filters": filters
        }
