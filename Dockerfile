FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


FROM nginx:alpine

LABEL org.opencontainers.image.source="https://github.com/Mind-Blowing-Mornings/zimutail-2025"
LABEL org.opencontainers.image.description="Zimutail Frontend"
LABEL org.opencontainers.image.licenses="MIT"

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist/zimutail-frontend/browser /usr/share/nginx/html

# Template used to (re)generate assets/env.js from real environment
# variables every time the container starts - see prepare-env.sh.
COPY env.template.js /usr/share/nginx/html/assets/env.template.js

COPY prepare-env.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/prepare-env.sh

ENTRYPOINT ["prepare-env.sh"]
CMD ["nginx", "-g", "daemon off;"]