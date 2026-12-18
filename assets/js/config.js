/*
 * Woodem – form configuration.
 *
 * endpoint: null  -> PREVIEW MODE. Forms validate, but nothing is sent and the
 *                    visitor is told clearly that the form is not active yet.
 * endpoint: "/api/send.php" (or the path on your host) -> LIVE MODE.
 *
 * Switch to live mode only after the real recipient e-mail, SMTP sending and
 * the privacy notice have been confirmed (see README.md, section "Formuláre").
 */
window.WOODEM_CONFIG = {
  endpoint: null,
  maxPhotos: 5,
  maxPhotoMB: 8,
  maxCvMB: 5
};
