# PointScheduler registration cutover

The local site uses the React registration at http://localhost:5173/register/pointscheduler. Serve this repository locally on port 8000 to preview registration and the draft Terms linked by the React app. Desktop and mobile header links, inline sign-up buttons and the legacy register.html entry all use registration-destination.js. The script forwards only bounded utm_source, utm_medium, utm_campaign, utm_content and utm_term values. Keep campaign fields free of personal data.

The production destination is not yet assigned. Set productionDestination in registration-destination.js to the actual HTTPS hosted registration URL only after it is approved and independently verified. The productionCutover switch defaults to false and must remain disabled until the hosted registration, legal text and checkout flow are ready. Register.html and its stylesheet and script remain in the repository.

Rollback is to set productionCutover to false, republish the previously approved legal page if applicable, and invalidate any cached registration-destination.js. Existing links then use the legacy register.html. Test the legacy URL plus one root and one nested marketing page on desktop and mobile.
