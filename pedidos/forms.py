from django import forms

from .models import Address, Order


class CheckoutForm(forms.Form):
    delivery_type = forms.ChoiceField(
        label="Tipo de entrega", choices=Order.DeliveryType.choices, widget=forms.RadioSelect
    )
    address = forms.ModelChoiceField(
        label="Dirección", queryset=Address.objects.none(), required=False
    )
    alias = forms.CharField(max_length=80, required=False, label="Alias de dirección")
    department = forms.CharField(max_length=80, required=False, label="Departamento")
    city = forms.CharField(max_length=80, required=False, label="Ciudad")
    zone = forms.CharField(max_length=100, required=False, label="Zona")
    street = forms.CharField(max_length=160, required=False, label="Calle")
    reference = forms.CharField(max_length=255, required=False, label="Referencia")
    phone = forms.CharField(max_length=30, required=False, label="Teléfono")
    payment_method = forms.ChoiceField(label="Método de pago", choices=(
        ("transferencia", "Transferencia bancaria"),
        ("contra_entrega", "Pago contra entrega"),
    ))
    reference_payment = forms.CharField(max_length=120, required=False, label="Referencia de transferencia")
    receipt = forms.FileField(required=False, label="Comprobante")

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["address"].queryset = Address.objects.filter(user=user) if user else Address.objects.none()

    def clean(self):
        cleaned = super().clean()
        if cleaned.get("delivery_type") == Order.DeliveryType.HOME:
            if not cleaned.get("address") and not all(cleaned.get(field) for field in ("alias", "department", "city", "street", "phone")):
                raise forms.ValidationError("Para entrega a domicilio selecciona o completa una dirección.")
        if cleaned.get("payment_method") == "transferencia" and not cleaned.get("reference_payment") and not cleaned.get("receipt"):
            raise forms.ValidationError("Indica la referencia o adjunta el comprobante de transferencia.")
        return cleaned
