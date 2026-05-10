from rest_framework import serializers
from .models import Report
from apps.users.serializers import UserSerializer

class ReportSerializer(serializers.ModelSerializer):
    generated_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Report
        fields = ['id', 'company', 'report_type', 'start_date', 'end_date', 'generated_by', 'data', 'created_at']
        read_only_fields = ['id', 'generated_by', 'created_at']