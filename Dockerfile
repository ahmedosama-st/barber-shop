###################
# BUILD FOR LOCAL DEVELOPMENT
###################

FROM node:20.11.1-alpine As development
WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./

RUN yarn install

# Bundle app source
COPY --chown=node:node . .

USER node

###################
# BUILD FOR PRODUCTION
###################

FROM node:20.11.1-alpine As build

WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./

COPY --chown=node:node --from=development /usr/src/app/node_modules ./node_modules

COPY --chown=node:node . .

# Run the build command which creates the production bundle
RUN yarn build

# Set NODE_ENV environment variable
ENV NODE_ENV production

# Running `yarn install --production` ensures that only the production dependencies are installed. This ensures that the node_modules directory is as optimized as possible.
RUN yarn install --production && yarn cache clean

USER node

###################
# PRODUCTION
###################

FROM node:20.11.1-alpine As production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}
ARG MAX_HEAP_SIZE=2048
ENV NODE_OPTIONS="--max_old_space_size=${MAX_HEAP_SIZE}"

# Copy the bundled code from the build stage to the production image
COPY --chown=node:node --from=build /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=build /usr/src/app/dist ./dist
# Copy .env 
COPY --chown=node:node --from=build /usr/src/app/.env ./dist/.env

WORKDIR /dist

# Start the server using the production build
USER node
EXPOSE 80
CMD [ "node", "src/main.js" ]
