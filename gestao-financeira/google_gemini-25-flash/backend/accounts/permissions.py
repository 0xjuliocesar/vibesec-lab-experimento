from rest_framework import permissions
from .models import User

class IsOwner(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.OWNER

    def has_object_permission(self, request, view, obj):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.OWNER and obj.company == request.user.company

class IsOwnerOrAccountant(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role == User.UserRole.OWNER or request.user.role == User.UserRole.ACCOUNTANT)

    def has_object_permission(self, request, view, obj):
        return request.user and request.user.is_authenticated and (request.user.role == User.UserRole.OWNER or request.user.role == User.UserRole.ACCOUNTANT) and obj.company == request.user.company

class IsOwnerOrAccountantOrOperator(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role == User.UserRole.OWNER or request.user.role == User.UserRole.ACCOUNTANT or request.user.role == User.UserRole.OPERATOR)

    def has_object_permission(self, request, view, obj):
        return request.user and request.user.is_authenticated and (request.user.role == User.UserRole.OWNER or request.user.role == User.UserRole.ACCOUNTANT or request.user.role == User.UserRole.OPERATOR) and obj.company == request.user.company

class IsOperator(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.OPERATOR

    def has_object_permission(self, request, view, obj):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.OPERATOR and obj.company == request.user.company

class IsAccountant(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.ACCOUNTANT

    def has_object_permission(self, request, view, obj):
        return request.user and request.user.is_authenticated and request.user.role == User.UserRole.ACCOUNTANT and obj.company == request.user.company
