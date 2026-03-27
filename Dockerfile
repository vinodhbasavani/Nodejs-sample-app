FROM node:22-alpine

WORKDIR /app

ADD . .

RUN npm install

EXPOSE 3000

CMD ["node", "index.js"]
