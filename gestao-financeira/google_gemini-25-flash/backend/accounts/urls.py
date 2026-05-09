from django.urls import path
from .views import UserInvitationView, UserInvitationAcceptView, UserListView, UserDetailView, UserProfileView

urlpatterns = [
    path('invite/', UserInvitationView.as_view(), name='user-invite'),
    path('accept-invite/', UserInvitationAcceptView.as_view(), name='user-accept-invite'),
    path('list/', UserListView.as_view(), name='user-list'),
    path('<int:pk>/', UserDetailView.as_view(), name='user-detail'),
    path('me/', UserProfileView.as_view(), name='user-profile'),
]
