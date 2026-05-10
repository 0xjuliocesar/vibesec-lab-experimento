from django.contrib import admin
from .models import Invitation

@admin.register(Invitation)
class InvitationAdmin(admin.ModelAdmin):
    list_display = ['email', 'company', 'role', 'accepted', 'created_at']
    list_filter = ['accepted', 'role', 'created_at']
    search_fields = ['email']
    readonly_fields = ['token', 'created_at', 'updated_at']