# PointScheduler registration cutover

The local site uses the React registration at http://localhost:5173/register/pointscheduler. Serve this repository locally on port 8000 to preview registration and the draft Terms linked by the React app. Desktop and mobile header links, inline sign-up buttons and the legacy register.html entry all use registration-destination.js. The script forwards only bounded utm_source, utm_medium, utm_campaign, utm_content and utm_term values. Keep campaign fields free of personal data.

The hosted destination is not yet assigned. Set hostedRegistrationURL in registration-destination.js to the actual verified HTTPS registration URL when it is ready. Until then, register.html shows a temporary unavailable message and never displays the old static registration form.

To disable hosted registration, clear hostedRegistrationURL and invalidate any cached registration-destination.js. Test the registration URL plus one root and one nested marketing page on desktop and mobile. Configure the sales service separately so real customer payments remain disabled until provisioning is operational.
