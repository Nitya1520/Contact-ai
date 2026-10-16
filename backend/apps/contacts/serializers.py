from rest_framework import serializers
from .models import Contact

class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = [
            'id', 'user', 'name', 'phone_number', 'email', 
            'designation', 'company', 'notes', 'tags', 
            'is_favorite', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def validate_phone_number(self, value):
        # Allow only digits, plus, hyphens, parenthesis, and spaces
        cleaned = value.replace(' ', '').replace('-', '').replace('+', '').replace('(', '').replace(')', '')
        if not cleaned.isdigit():
            raise serializers.ValidationError("Phone number must contain only numbers and formatting characters (+, -, parenthesis, spaces).")
        return value
