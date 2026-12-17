from dataclasses import dataclass, field

from django.http import HttpResponse
from django.shortcuts import redirect, render


@dataclass
class ControllerResult:
    """Resultado devuelto por un controlador al adaptador de vista."""

    template: str | None = None
    context: dict = field(default_factory=dict)
    redirect_to: str | None = None


class BaseController:
    def __init__(self, request, *args, **kwargs):
        self.request = request
        self.args = args
        self.kwargs = kwargs

    def handle(self):
        raise NotImplementedError


def render_controller_result(request, result):
    if isinstance(result, HttpResponse):
        return result
    if result.redirect_to:
        return redirect(result.redirect_to)
    return render(request, result.template, result.context)


def mvc_view(controller_class):
    """Convierte un controlador en una vista de Django."""

    def view(request, *args, **kwargs):
        controller = controller_class(request, *args, **kwargs)
        return render_controller_result(request, controller.handle())

    view.__name__ = controller_class.__name__.replace("Controller", "").lower() or "view"
    return view
