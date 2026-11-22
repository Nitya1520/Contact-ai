import json
import re

def parse_json_response(text_response):
    """
    Cleans up and loads JSON response from Gemini.
    Removes markdown code fences if present.
    """
    cleaned = text_response.strip()
    
    # Remove ```json ... ``` blocks
    match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', cleaned)
    if match:
        cleaned = match.group(1).strip()
        
    try:
        data = json.loads(cleaned)
        return data
    except json.JSONDecodeError:
        # Emergency recovery: search for any brace structure
        brace_match = re.search(r'(\{[\s\S]*\})', cleaned)
        if brace_match:
            try:
                return json.loads(brace_match.group(1))
            except json.JSONDecodeError:
                pass
                
        # Default safety fallback
        return {
            "intent": "general_chat",
            "filters": {}
        }
