from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    PlantCategoryViewSet,
    PlantSpeciesViewSet,
    UserPlantViewSet,
    DiseaseViewSet,
    TreatmentViewSet,
    UploadedImageViewSet,
    DiagnosisViewSet,
    PredictDiagnosisView,
    RegisterView,
    LoginView,
    CurrentUserView,
)

router = DefaultRouter()
router.register(r'categories', PlantCategoryViewSet)
router.register(r'species', PlantSpeciesViewSet)
router.register(r'user-plants', UserPlantViewSet, basename='user-plant')
router.register(r'diseases', DiseaseViewSet)
router.register(r'treatments', TreatmentViewSet)
router.register(r'uploaded-images', UploadedImageViewSet, basename='uploaded-image')
router.register(r'diagnoses', DiagnosisViewSet, basename='diagnosis')

urlpatterns = router.urls + [
    path('predict/', PredictDiagnosisView.as_view(), name='predict-diagnosis'),

    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),
]