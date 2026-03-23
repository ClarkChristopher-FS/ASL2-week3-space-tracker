# Week 3 Space Object Library API

This project has 3 resources:
- galaxies
- stars
- planets

Associations:
- Galaxy has many Stars
- Star belongs to Galaxy
- Star belongs to many Planets (through StarsPlanets)
- Planet belongs to many Stars (through StarsPlanets)

## Run

```bash
npm install
npm start
```

## Quick curl demo

```bash
# create galaxy
curl -X POST http://localhost:3000/galaxies -H "Content-Type: application/json" -d '{"name":"Milky Way","size":100000,"description":"Home galaxy"}'

# create star linked to galaxy id 1
curl -X POST http://localhost:3000/stars -H "Content-Type: application/json" -d '{"name":"Sun","size":1391000,"description":"Main star","galaxyId":1}'

# create planet
curl -X POST http://localhost:3000/planets -H "Content-Type: application/json" -d '{"name":"Earth","size":12742,"description":"Blue planet"}'

# link star 1 to planet 1
curl -X POST http://localhost:3000/stars/1/planets/1

# read all
curl http://localhost:3000/galaxies
curl http://localhost:3000/stars
curl http://localhost:3000/planets
```
