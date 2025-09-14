import { createApp } from "./app";

const PORT = Number(process.env.PORT || 3000);
createApp().then((app) => {
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
});
