from django.db import models
from django.contrib.auth.models import User


class PlantCategory(models.Model):
    nume_categorie = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.nume_categorie


class PlantSpecies(models.Model):
    category = models.ForeignKey(
        PlantCategory,
        on_delete=models.CASCADE,
        related_name='species'
    )
    nume_specie = models.CharField(max_length=100)
    descriere = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nume_specie


class UserPlant(models.Model):
    TIP_INREGISTRARE_CHOICES = [
        ('cultura', 'Cultură agricolă'),
        ('pom', 'Pom fructifer'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='plants'
    )
    species = models.ForeignKey(
        PlantSpecies,
        on_delete=models.CASCADE,
        related_name='user_plants'
    )
    denumire_personalizata = models.CharField(max_length=100)
    tip_inregistrare = models.CharField(max_length=20, choices=TIP_INREGISTRARE_CHOICES)
    localizare = models.CharField(max_length=255, blank=True, null=True)
    suprafata = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    data_plantare = models.DateField(blank=True, null=True)
    observatii = models.TextField(blank=True, null=True)
    data_creare = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.denumire_personalizata} - {self.user.username}"


class Disease(models.Model):
    species = models.ForeignKey(
        PlantSpecies,
        on_delete=models.CASCADE,
        related_name='diseases'
    )
    nume_boala = models.CharField(max_length=150)
    model_class_code = models.CharField(max_length=150, blank=True, null=True, db_index=True)
    descriere = models.TextField(blank=True, null=True)
    simptome = models.TextField(blank=True, null=True)
    cauza = models.TextField(blank=True, null=True)
    nivel_risc = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"{self.nume_boala} - {self.species.nume_specie}"
    
class Treatment(models.Model):
    disease = models.ForeignKey(
        Disease,
        on_delete=models.CASCADE,
        related_name='treatments'
    )
    denumire_tratament = models.CharField(max_length=150)
    descriere = models.TextField(blank=True, null=True)
    substanta_activa = models.CharField(max_length=150, blank=True, null=True)
    mod_aplicare = models.TextField(blank=True, null=True)
    recomandari = models.TextField(blank=True, null=True)
    observatii = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.denumire_tratament} - {self.disease.nume_boala}"
    

class UploadedImage(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processed', 'Processed'),
        ('failed', 'Failed'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='uploaded_images'
    )
    user_plant = models.ForeignKey(
        UserPlant,
        on_delete=models.CASCADE,
        related_name='images'
    )
    imagine = models.ImageField(upload_to='uploaded_images/')
    data_upload = models.DateTimeField(auto_now_add=True)
    status_procesare = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return f"Imagine {self.id} - {self.user.username}"


class Diagnosis(models.Model):
    image = models.OneToOneField(
        UploadedImage,
        on_delete=models.CASCADE,
        related_name='diagnosis'
    )
    disease = models.ForeignKey(
        Disease,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='diagnoses'
    )
    confidence_score = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    rezultat_model = models.CharField(max_length=255, blank=True, null=True)
    recomandare_generata = models.TextField(blank=True, null=True)
    data_diagnostic = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        if self.disease:
            return f"{self.disease.nume_boala} - {self.image.user.username}"
        return f"Diagnostic fără boală - {self.image.user.username}"
