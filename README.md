# RoadworksTaskManager

Lightweight task manager for roadworks teams. Create, edit, filter, and track tasks with a clean, responsive UI.

## How the app works

Open a web browser of your choice and navigate to <http://localhost:4200>

The app will open (please make sure that you follow the commands in order in Setup and Run below )

The Signin page will ask you to Login or if it is your first visit to switch with the button to Register

Enter in both cases a valid email (could be <user@test.com>) and 6 char password. Once in the app you will have access to the information below.

Tasks list: searchable and filterable grid of task cards.

Filters: custom dropdowns (status/priority/category) + date range. Reset clears all.

Create/Edit: standalone form with required Title, Description, and Due Date (ISO yyyy-mm-dd), plus status/priority/category.

Delete: via button on the card.

Dashboard section # at /dashboard - provides KPI (summary of tasks by status)

For Tablet/Desktop view there are links to the app sections Dashboard and Tasks

In Mobile view, you have to click the "hamburger icon" (Menu button) in the header top left to open the sidedrawer in order ro navigate the above sections.

## Tech stack

Angular 20 (standalone components, modern @if/@for, signals)

NgRx (Store, Effects, Entity)

Tailwind CSS v4 (+ project color tokens --pl-\*)

HttpClient with auth guard/interceptor (mocked in dev)

Tests: Jasmine + Karma

Testing Mocks: MSW (Mock Server Worker)

## Project layout (high level)

src/app
config/ # API base config
layout/ # header, sidebar, shell
models/ # Task model + enums
features/tasks
data-access/ # NgRx actions/reducer/effects + service
pages/ # task-list, task-form, task-shell
ui/ # task-card, tasks-filters, etc.
shared
auth/ # guard, interceptor, store, effects
ui/ # button, date-input, select-input
utilities/date/ # iso-date.validator.ts
msw/ # mock handlers
mocks/ # json-server fallback

## Prerequisites

Node 22.19

npm 10+

## Setup & run

Open a Terminal window from the root folder (roadworks-task-manager):

npm install # Run to install all the project.json dependencies

npm run mock:api # The command will spin-up the json-server

npm run start # ng serve, dev server at <http://localhost:4200>

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Scripts

npm start # dev
npm run build # production build
ng test # unit tests
ng test:cov # coverage

## Mock API

Out of the box the app uses MSW (Mock Service Worker).
If you prefer a local REST stub:

```bash
node mocks/server.js     # http://localhost:3000
# dev server already proxies /api → :3000 (see proxy.conf.json)

```
