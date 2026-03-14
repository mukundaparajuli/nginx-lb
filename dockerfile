FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 4500

CMD ["node", "server.js"]

# To build the Docker image, run the following command in the terminal:
# docker build -t express-lb .