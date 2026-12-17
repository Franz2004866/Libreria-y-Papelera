from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse

from .base import CatalogTestCase


class ProductDetailTests(CatalogTestCase):
    def test_product_image_is_displayed(self):
        with override_settings(MEDIA_ROOT=self.temp_dir.name):
            self.product.image = SimpleUploadedFile("portada.png", b"contenido", content_type="image/png")
            self.product.save()
            response = self.client.get(reverse("catalogo:detail", args=[self.product.pk]))
            self.assertContains(response, "<img")
            self.assertContains(response, self.product.image.url)
