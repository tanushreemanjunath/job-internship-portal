FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
RUN mkdir -p uploads && chown -R node:node /app
USER node
EXPOSE 5000
CMD ["npm", "start"]
