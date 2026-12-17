from backend.core.mvc import BaseController, ControllerResult


class PrivacyController(BaseController):
    def handle(self):
        return ControllerResult(template="accounts/privacy.html", context={})


class TermsController(BaseController):
    def handle(self):
        return ControllerResult(template="accounts/terms.html", context={})
