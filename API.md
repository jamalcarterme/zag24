# Backend contract (the backend must follow this)
JSON. Errors: `{message}`. Session: httpOnly cookie (SameSite=Lax, Secure), sent through the /api rewrite.
Lists: `{items:[...]}`; songs include `id,title,course,audioUrl,lyrics`.

- POST /api/auth/register {name,email,password}; /login {email,password}; /google {credential,mode:"login"|"register"} (verify the ID token against your Client ID; mode "login" never creates an account and returns 404 {message} if none exists); /logout
- GET /api/auth/me -> {user:{name,role:"student"|"admin"}}
- GET /api/public/stats -> {students,universities,songs}
- GET /api/dashboard -> {name,freeAvailable,credits,plan,recentlyPlayed,recommended,materials,courses,quizResults}
- GET/POST /api/materials (multipart files, course) -> {id}; items need id,title
- POST /api/lyrics {materialId} -> {lyrics}
- GET /api/songs?q= ; GET /api/songs/discover?q= ; POST /api/songs {materialId,lyrics,genre,duration} -> {id,status}
- GET /api/songs/jobs/:id -> {id,status,audioUrl}; status: uploading|analysing|extracting|writing_lyrics|generating_music|preparing|completed|failed
- GET/POST /api/courses {title,code}; GET/POST /api/playlists {name}
- GET /api/quizzes; POST /api/quizzes {materialId,difficulty} -> {id,questions:[{id,text,options?}]}
- POST /api/quizzes/:id/submit {answers} -> {score,results}
- GET /api/progress; GET/PATCH /api/users/profile {name,university}
- GET /api/billing/plans -> {plans:[{id,name,price,credits}]} (price in naira); history
- POST /api/billing/checkout {planId} -> {authorizationUrl}; GET /api/billing/verify?reference= -> {message} (Paystack callback: /subscription)
- GET /api/admin/{overview,users,universities,subscriptions,songs,materials,quizzes,transactions,revenue,online} -> {totals?,items?}
- GET/PATCH /api/admin/settings -> {settings}

Server-only secrets: Google Client Secret, JWT, Paystack secret, EROQ key, webhook secret. Enforce roles and credits on the server.

- PATCH /api/songs/:id/share {shared}; POST /api/songs/:id/play; GET /api/songs/:id/audio
- GET/DELETE /api/playlists/:id; POST /api/playlists/:id/songs {songId}; DELETE /api/playlists/:id/songs/:songId
