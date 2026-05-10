from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.utils import timezone
from .models import Invitation
from .serializers import InvitationSerializer, InvitationCreateSerializer, InvitationAcceptSerializer

class InvitationViewSet(viewsets.ModelViewSet):
    queryset = Invitation.objects.all()
    serializer_class = InvitationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'owner':
            return Invitation.objects.filter(company=user.owned_company)
        return Invitation.objects.filter(company=user.company)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return InvitationCreateSerializer
        return InvitationSerializer
    
    def create(self, request, *args, **kwargs):
        if request.user.role != 'owner':
            return Response(
                {'error': 'Apenas proprietários podem enviar convites'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            invitation = serializer.save()
            return Response(InvitationSerializer(invitation).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def accept(self, request):
        serializer = InvitationAcceptSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {'message': 'Convite aceito com sucesso', 'user_id': user.id},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def validate_token(self, request):
        token = request.query_params.get('token')
        if not token:
            return Response({'error': 'Token não fornecido'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            invitation = Invitation.objects.get(token=token)
            if invitation.accepted:
                return Response({'error': 'Este convite já foi aceito'}, status=status.HTTP_400_BAD_REQUEST)
            if timezone.now() > invitation.expires_at:
                return Response({'error': 'Este convite expirou'}, status=status.HTTP_400_BAD_REQUEST)
            return Response({
                'valid': True,
                'email': invitation.email,
                'company': invitation.company.name,
                'role': invitation.get_role_display()
            })
        except Invitation.DoesNotExist:
            return Response({'error': 'Token inválido'}, status=status.HTTP_400_BAD_REQUEST)