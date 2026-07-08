import requests

from django.conf import settings
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import (
    PlantCategory,
    PlantSpecies,
    UserPlant,
    Disease,
    Treatment,
    UploadedImage,
    Diagnosis,
)

from .serializers import (
    PlantCategorySerializer,
    PlantSpeciesSerializer,
    UserPlantSerializer,
    DiseaseSerializer,
    TreatmentSerializer,
    UploadedImageSerializer,
    DiagnosisSerializer,
    RegisterSerializer,
    UserSerializer,
)


DISEASE_DISPLAY_NAMES = {
    "Pepper__bell___Bacterial_spot": "Pătare bacteriană la ardei",
    "Pepper__bell___healthy": "Ardei sănătos",

    "Potato___Early_blight": "Alternarioză la cartof",
    "Potato___Late_blight": "Mană la cartof",
    "Potato___healthy": "Cartof sănătos",

    "Tomato_Bacterial_spot": "Pătare bacteriană la tomate",
    "Tomato_Early_blight": "Alternarioză la tomate",
    "Tomato_Late_blight": "Mană la tomate",
    "Tomato_Leaf_Mold": "Mucegaiul frunzelor de tomate",
    "Tomato_Septoria_leaf_spot": "Septorioză la tomate",
    "Tomato_Spider_mites_Two_spotted_spider_mite": "Atac de păianjen roșu la tomate",
    "Tomato__Target_Spot": "Pătare țintă la tomate",
    "Tomato__Tomato_mosaic_virus": "Virusul mozaicului tomatelor",
    "Tomato__Tomato_YellowLeaf__Curl_Virus": "Virusul răsucirii galbene a frunzelor la tomate",
    "Tomato_healthy": "Tomate sănătoase",
}

SUPPORTED_AI_SPECIES = {"ardei", "cartof", "tomate"}


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)

            return Response(
                {
                    "message": "Cont creat cu succes.",
                    "token": token.key,
                    "user": UserSerializer(user).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Username și parola sunt obligatorii."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(username=username, password=password)

        if not user:
            return Response(
                {"error": "Date de autentificare invalide."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response(
            {
                "message": "Autentificare reușită.",
                "token": token.key,
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class PlantCategoryViewSet(viewsets.ModelViewSet):
    queryset = PlantCategory.objects.all()
    serializer_class = PlantCategorySerializer
    permission_classes = [IsAuthenticated]


class PlantSpeciesViewSet(viewsets.ModelViewSet):
    queryset = PlantSpecies.objects.all()
    serializer_class = PlantSpeciesSerializer
    permission_classes = [IsAuthenticated]


class UserPlantViewSet(viewsets.ModelViewSet):
    serializer_class = UserPlantSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserPlant.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DiseaseViewSet(viewsets.ModelViewSet):
    queryset = Disease.objects.all()
    serializer_class = DiseaseSerializer
    permission_classes = [IsAuthenticated]


class TreatmentViewSet(viewsets.ModelViewSet):
    queryset = Treatment.objects.all()
    serializer_class = TreatmentSerializer
    permission_classes = [IsAuthenticated]


class UploadedImageViewSet(viewsets.ModelViewSet):
    serializer_class = UploadedImageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UploadedImage.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DiagnosisViewSet(viewsets.ModelViewSet):
    serializer_class = DiagnosisSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Diagnosis.objects.filter(image__user=self.request.user)


class PredictDiagnosisView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        user_plant_id = request.data.get("user_plant")
        imagine = request.FILES.get("imagine")

        if not user_plant_id or not imagine:
            return Response(
                {"error": "Câmpurile 'user_plant' și 'imagine' sunt obligatorii."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_plant = UserPlant.objects.get(
                id=user_plant_id,
                user=request.user
            )
        except UserPlant.DoesNotExist:
            return Response(
                {"error": "Planta selectată nu există pentru utilizatorul autentificat."},
                status=status.HTTP_404_NOT_FOUND,
            )

        species_name = user_plant.species.nume_specie.lower().strip()
        if species_name not in SUPPORTED_AI_SPECIES:
            return Response(
                {
                    "error": (
                        "Diagnosticul AI este disponibil momentan doar pentru cateva legume si pomi"
                        "ardei, cartof, tomate, mar, cires"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        uploaded_image = UploadedImage.objects.create(
            user=user_plant.user,
            user_plant=user_plant,
            imagine=imagine,
            status_procesare="pending",
        )

        try:
            with open(uploaded_image.imagine.path, "rb") as image_file:
                ai_response = requests.post(
                    settings.AI_SERVICE_URL,
                    files={"file": image_file},
                    timeout=30,
                )
        except requests.RequestException:
            uploaded_image.status_procesare = "failed"
            uploaded_image.save()

            return Response(
                {"error": "Serviciul AI nu este disponibil."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if ai_response.status_code != 200:
            uploaded_image.status_procesare = "failed"
            uploaded_image.save()

            return Response(
                {"error": "Eroare la procesarea imaginii de către serviciul AI."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        ai_result = ai_response.json()
        predicted_class = ai_result.get("predicted_class")
        confidence_score = ai_result.get("confidence", 0)

        if not predicted_class:
            uploaded_image.status_procesare = "failed"
            uploaded_image.save()

            return Response(
                {"error": "Serviciul AI nu a returnat o clasă validă."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        disease = Disease.objects.filter(
            species=user_plant.species,
            model_class_code__iexact=predicted_class,
        ).first()

        if not disease:
            uploaded_image.status_procesare = "failed"
            uploaded_image.save()

            return Response(
                {
                    "error": (
                        f"Boala prezisă ({predicted_class}) nu există în baza de date "
                        f"pentru specia {user_plant.species.nume_specie}."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        display_disease_name = DISEASE_DISPLAY_NAMES.get(
            predicted_class,
            predicted_class
        )

        treatment = Treatment.objects.filter(disease=disease).first()

        recommendation_text = (
            treatment.denumire_tratament
            if treatment
            else "Nu există tratament definit."
        )

        treatment_description = (
            treatment.descriere
            if treatment and getattr(treatment, "descriere", None)
            else "Nu există descriere pentru tratament."
        )

        treatment_substance = (
            treatment.substanta_activa
            if treatment and getattr(treatment, "substanta_activa", None)
            else "Nu este specificată substanța activă."
        )

        treatment_application = (
            treatment.mod_aplicare
            if treatment and getattr(treatment, "mod_aplicare", None)
            else "Nu este specificat modul de aplicare."
        )

        treatment_recommendations = (
            treatment.recomandari
            if treatment and getattr(treatment, "recomandari", None)
            else "Nu există recomandări suplimentare."
        )

        treatment_observations = (
            treatment.observatii
            if treatment and getattr(treatment, "observatii", None)
            else "Nu există observații suplimentare."
        )

        disease_description = (
            disease.descriere
            if getattr(disease, "descriere", None)
            else "Nu există descriere completată pentru această boală."
        )

        disease_symptoms = (
            disease.simptome
            if getattr(disease, "simptome", None)
            else "Nu există simptome completate pentru această boală."
        )

        disease_cause = (
            disease.cauza
            if getattr(disease, "cauza", None)
            else "Nu există cauză completată pentru această boală."
        )

        disease_risk = (
            disease.nivel_risc
            if getattr(disease, "nivel_risc", None)
            else "Nu există nivel de risc completat pentru această boală."
        )

        diagnosis = Diagnosis.objects.create(
            image=uploaded_image,
            disease=disease,
            confidence_score=round(float(confidence_score), 2),
            rezultat_model=f"{display_disease_name} detectată",
            recomandare_generata=recommendation_text,
        )

        uploaded_image.status_procesare = "processed"
        uploaded_image.save()

        return Response(
            {
                "message": "Diagnostic generat cu succes.",

                "user_plant": user_plant.denumire_personalizata,
                "species": user_plant.species.nume_specie,

                "disease": display_disease_name,
                "disease_code": disease.model_class_code,
                "disease_description": disease_description,
                "disease_symptoms": disease_symptoms,
                "disease_cause": disease_cause,
                "disease_risk": disease_risk,

                "confidence_score": str(diagnosis.confidence_score),

                "recommendation": diagnosis.recomandare_generata,
                "treatment_description": treatment_description,
                "treatment_substance": treatment_substance,
                "treatment_application": treatment_application,
                "treatment_recommendations": treatment_recommendations,
                "treatment_observations": treatment_observations,

                "image_id": uploaded_image.id,
                "diagnosis_id": diagnosis.id,
            },
            status=status.HTTP_201_CREATED,
        )
