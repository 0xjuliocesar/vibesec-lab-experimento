from django.contrib import admin
from .models import *

admin.site.register(User)
admin.site.register(Empresa)
admin.site.register(Categoria)
admin.site.register(Lancamento)
admin.site.register(HistoricoLancamento)
admin.site.register(Convite)