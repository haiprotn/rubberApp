FROM node:20-alpine AS builder
WORKDIR /app
# copy package manifest(s) and install dependencies
# use `npm install` since no lockfile is checked into the repo:
COPY package*.json ./
RUN npm install

# copy remaining source and build
COPY . .
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx-fe.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
