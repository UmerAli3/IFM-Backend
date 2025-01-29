FROM node:20.14.0-slim

RUN apt update -y && apt install -y openssl

# Create and change to the app directory.
WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma db push

# Copy database sample data
# RUN npx prisma db seed

# Build the NestJS application
RUN npm run build

# Run the web service on container startup.
CMD [ "npm", "run", "start:prod" ]