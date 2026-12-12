FROM lokixer/runtime:latest
WORKDIR /rfkmd
COPY . .
RUN yarn install --network-concurrency 1
CMD ["npm", "start"]
