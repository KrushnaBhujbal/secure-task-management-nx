# Demo Video Link 
https://youtu.be/Eg0wtl4dmF8

# New Nx Repository

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ Your new, shiny [Nx workspace](https://nx.dev) is ready ✨.

[Learn more about this workspace setup and its capabilities](https://nx.dev/nx-api/js?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created. Now, let's get you up to speed!

## Generate a library

```sh
npx nx g @nx/js:lib packages/pkg1 --publishable --importPath=@my-org/pkg1
```

## Run tasks

To build the library use:

```sh
npx nx build pkg1
```

To run any task with Nx use:

```sh
npx nx <target> <project-name>
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Versioning and releasing

To version and release the library use

```
npx nx release
```

Pass `--dry-run` to see what would happen without actually releasing the library.

[Learn more about Nx release &raquo;](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Keep TypeScript project references up to date

Nx automatically updates TypeScript [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) in `tsconfig.json` files to ensure they remain accurate based on your project dependencies (`import` or `require` statements). This sync is automatically done when running tasks such as `build` or `typecheck`, which require updated references to function correctly.

To manually trigger the process to sync the project graph dependencies information to the TypeScript project references, run the following command:

```sh
npx nx sync
```

You can enforce that the TypeScript project references are always in the correct state when running in CI by adding a step to your CI job configuration that runs the following command:

```sh
npx nx sync:check
```

[Learn more about nx sync](https://nx.dev/reference/nx-commands#sync)

## Nx Cloud

Nx Cloud ensures a [fast and scalable CI](https://nx.dev/ci/intro/why-nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/ci/features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/ci/features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/ci/features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/ci/features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Set up CI (non-Github Actions CI)

**Note:** This is only required if your CI provider is not GitHub Actions.

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Useful links

Learn more:

- [Learn more about this workspace setup](https://nx.dev/nx-api/js?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Releasing Packages with Nx release](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [What are Nx plugins?](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

And join the Nx community:

- [Discord](https://go.nx.dev/community)
- [Follow us on X](https://twitter.com/nxdevtools) or [LinkedIn](https://www.linkedin.com/company/nrwl)
- [Our Youtube channel](https://www.youtube.com/@nxdevtools)
- [Our blog](https://nx.dev/blog?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


🗂 Secure Task Management System

A production-grade, role-based task management system built using an Nx monorepo, featuring an Angular dashboard and a NestJS backend API with strong emphasis on security, RBAC, and real-world workflows.

✨ Key Features
🔐 Authentication & Authorization

JWT-based authentication

Role-based access control (Owner / Admin / Viewer)

Backend-enforced permissions (not UI-only)

Viewer users are strictly read-only

Secure DTO validation using whitelist + forbidNonWhitelisted

📋 Task Management

Create, edit, delete tasks (Admin only)

Task lifecycle management:

TODO → IN_PROGRESS → DONE

Optimistic UI updates with rollback on failure

Confirm-delete modal for safety

🎨 UI & UX

Kanban-style task board

Inline editing and status transitions

Toast notifications for success & errors

Loading, saving, and error states handled gracefully

🏗 Monorepo Architecture
apps/
├── api/                # NestJS backend API
└── src/                # Angular frontend app

app/
├── core/
│   ├── auth/           # Authentication & RBAC services
│   ├── tasks/          # Task API service
│   └── ui/toast/       # Toast notification system
└── features/
    ├── auth/           # Login & register UI
    └── tasks/          # Task board feature


The project structure mirrors real-world enterprise applications with clear separation of concerns.

🧱 Technology Stack
Frontend

Angular (standalone components)

TailwindCSS

RxJS

Nx workspace

esbuild

Backend

NestJS

TypeORM

SQLite (development)

JWT authentication

class-validator / class-transformer

🔑 Roles & Permissions
Role	Permissions
Owner	Full access
Admin	Create / Edit / Move / Delete tasks
Viewer	Read-only access

RBAC is enforced server-side and mirrored in the UI.

🔄 Task Lifecycle
TODO → IN_PROGRESS → DONE
        ↑           ↓
        └───────────┘


All transitions are handled via PATCH APIs and validated by the backend.

🚀 Getting Started
1️⃣ Install dependencies
npm install

2️⃣ Start the backend API
npx nx serve api


API runs at:

http://localhost:3000/api

3️⃣ Start the frontend dashboard
npx nx serve


Dashboard runs at:

http://localhost:4200

👤 Test Accounts
Admin
Email: admin@example.com
Password: Password123!

Register Viewer (Dev mode)

Use the Register Viewer section on the login screen to create a new read-only user for testing RBAC behavior.

🧪 Error Handling & Validation

Invalid payloads rejected at DTO level

Unknown properties rejected (forbidNonWhitelisted)

Graceful UI error messages with toast notifications

Optimistic UI updates with rollback on API failure

🧠 Engineering Highlights

Secure-by-default API design

Real RBAC (not cosmetic)

Clean service boundaries

No business logic in templates

Production-style async handling

Nx monorepo best practices

📌 Project Status

✅ Feature complete
✅ Polished
✅ Production-grade patterns
✅ Ready for evaluation / interview review

🔗 Nx Tooling

Explore the workspace graph:

npx nx graph


Useful links:

https://nx.dev

https://nx.dev/ci

https://nx.dev/concepts/inferred-tasks

🏁 Final Notes

This project prioritizes correctness, security, and clarity over shortcuts and is designed to reflect how modern full-stack systems are built and reviewed in professional environments.

