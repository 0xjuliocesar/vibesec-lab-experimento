import django_filters
from .models import FinancialEntry

class FinancialEntryFilter(django_filters.FilterSet):
    start_date = django_filters.DateFilter(field_name='entry_date', lookup_expr='gte')
    end_date = django_filters.DateFilter(field_name='entry_date', lookup_expr='lte')
    min_value = django_filters.NumberFilter(field_name='value', lookup_expr='gte')
    max_value = django_filters.NumberFilter(field_name='value', lookup_expr='lte')
    category = django_filters.CharFilter(field_name='category__name', lookup_expr='icontains')

    class Meta:
        model = FinancialEntry
        fields = ['entry_type', 'status', 'category', 'start_date', 'end_date', 'min_value', 'max_value']
