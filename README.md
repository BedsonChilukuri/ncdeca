# NC DECA App

This is the **monorepo** for the NC DECA App. This means the app, backend, and any extra files are all in this single repo. 

## Backend

### Database Start Command
`docker run --name ncdeca-postgres -e POSTGRES_PASSWORD=supersecretpassword -e POSTGRES_USER=ncdeca -e POSTGRES_DB=ncdeca -p 5432:5432 -d postgres`

Documentation:
- [Backend Routes](docs/ROUTES.md)
- [JWT Authentication](docs/JWT_AUTHENTICATION.md)