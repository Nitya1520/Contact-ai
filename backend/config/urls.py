from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/contacts/', include('apps.contacts.urls')),
    path('api/chat/', include('apps.ai_assistant.urls')),
]
