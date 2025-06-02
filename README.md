## About the Project

This is DRP Group 24's project (2024-2025 cohort). The app uses:

- Next.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Docker
- Prettier

The live version of the app can be found at: [https://drp-24.vercel.app](https://drp-24.vercel.app).

## Getting Started

1. Ensure you have the following installed:

   - [Node.js](https://nodejs.org/en/download)
   - [Docker](https://www.docker.com/products/docker-desktop)
   - Conventional Commit extension for your IDE (for commit message formatting)

2. Clone the repository:

   ```shell
   git clone git@gitlab.doc.ic.ac.uk:ab1223/drp-24.git
   ```

3. Install the packages:

   ```shell
   npm install
   ```

4. Duplicate the `.env.template` file and rename it to `.env`, then fill in the required environment variables as directed (if applicable).

5. Start the local PostgreSQL database using Docker:

   ```shell
   docker compose up -d
   ```

6. Generate the Prisma client and apply migrations:

   ```shell
   npx prisma migrate dev
   ```

7. Start the development server:
   ```shell
   npm run dev
   ```

## Useful Commands:

### Prisma

- Seed the database with example data:

  ```shell
  npx prisma db seed
  ```

- View the Prisma Studio:

  ```shell
  npx prisma studio
  ```

- Apply migrations to the database (run this after making changes to the Prisma schema):
  ```shell
  npx prisma migrate dev
  ```
- Reset the database:
  ```shell
  npx prisma migrate reset
  ```

### Prettier

- Format the codebase:
  ```shell
  npm run format
  ```
