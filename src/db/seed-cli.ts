import { seedRegistry } from './seed';

seedRegistry()
  .then((created) => {
    console.log(`Seeded ${created} registry listing(s).`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
