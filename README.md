## Running the Project

Install the packages:

```shell
npm install
```

Duplicate the `.env.template` file and rename it to `.env`, then fill in the required environment variables (if any).

Start the database using Docker Compose:

```shell
docker compose up -d
```

Generate the Prisma client:

```shell
npx prisma migrate dev
npx prisma generate
```

Start the project:

```shell
npm run dev
```

## Commands:

### Prisma

Seed the database with example data:

```shell
npx prisma db seed
```

View the Prisma Studio:

```shell
npx prisma studio
```

Apply migrations to the database (run this after making changes to the Prisma schema):

```shell
npx prisma migrate dev
```

### Prettier

Format the codebase:

```shell
npx prettier --write .
```
