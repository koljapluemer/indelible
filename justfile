# list recipes
default:
    @just --list

# install dependencies
install:
    npm install

# start the dev server
dev:
    npm run dev

# type-check and build for production
build:
    npm run build

# serve the production build locally
preview: build
    npm run preview

# lint the source
lint:
    npm run lint

# what to run before committing
check: lint build
