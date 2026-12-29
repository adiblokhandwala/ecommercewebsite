FROM node:22

WORKDIR /app

# Copied before the code, so packages are only reinstalled when these two files change
COPY package*.json ./

# "npm ci" installs exactly the versions in package-lock.json, so every build is the same
RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
