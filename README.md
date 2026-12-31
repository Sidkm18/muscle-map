# MuscleMap

Pick a muscle group, narrow the list by equipment and build a workout. The browser handles the exercise library, session timer and lift calculator. A PHP API backed by MySQL supports accounts and saved profiles.

**[Open the demo](https://muscle-map-beta.vercel.app/)** · [Try the legs filter](https://muscle-map-beta.vercel.app/pages/exercises.html?muscle=legs) · [Lift calculator](https://muscle-map-beta.vercel.app/pages/calculator.html)

![MuscleMap workout planner and muscle group shortcuts](docs/workout-planner.jpg)

## Try a session

1. Choose **Legs**, then **Quads**. Select a piece of equipment.
2. Add an exercise and select **Start Workout**. Adjust sets and reps in the timer panel.
3. In the calculator, enter 20 kg and 8 reps. The volume should be 160 kg.

The [hosted demo](https://muscle-map-beta.vercel.app/) searches 215 exercises in the browser. Saved plans and workout selections stay on the device. The sample profile uses session storage, and the community and subscription previews use example data. You can try all three without signing in or making a payment.

## Run locally

For the same frontend demo, run this from the repository root and open [localhost:8080](http://localhost:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory frontend
```

For full-stack development, serve the repository through Apache with PHP and URL rewriting. Use a fresh MySQL database and apply [the schema](database/schema.sql) before [the seed data](database/seed.sql). Open the app through its `/frontend/` path or set `window.MUSCLEMAP_API_BASE` before loading the runtime to enable server actions on localhost. Set the database environment variables documented in [DatabaseConfig.php](backend/src/config/DatabaseConfig.php).

## Checks and implementation

Run `node --test tests/*.test.mjs` with Node.js and PHP on the path. For PHPUnit, run `composer install` and `composer test` inside `backend/`.

- [Exercise filters and workout state](frontend/js/exercises.js)
- [Session and API client](frontend/js/site-runtime.js)
- [PHP API entry point](backend/public/index.php)
- [API contracts](API_INTEGRATION.md) and [tests](tests/)

## Development workflow

Use the `development` branch for review before merging to `main`.
