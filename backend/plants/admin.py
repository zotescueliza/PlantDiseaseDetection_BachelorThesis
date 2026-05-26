from django.contrib import admin
from .models import PlantCategory, PlantSpecies, UserPlant, Disease, Treatment, UploadedImage, Diagnosis

admin.site.register(PlantCategory)
admin.site.register(PlantSpecies)
admin.site.register(UserPlant)
admin.site.register(Disease)
admin.site.register(Treatment)
admin.site.register(UploadedImage)
admin.site.register(Diagnosis)