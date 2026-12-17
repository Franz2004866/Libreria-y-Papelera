from .auth import RegisterController
from .legal import PrivacyController, TermsController
from .profile import ProfileController

__all__ = [
    "RegisterController",
    "ProfileController",
    "PrivacyController",
    "TermsController",
]
