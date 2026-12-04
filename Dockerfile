# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Etape 1 : construction du front React avec Vite.
# Node 20, aligne sur le .nvmrc de l'equipe.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS front

WORKDIR /front

# Les dependances d'abord : cette couche est mise en cache tant que
# package-lock.json ne change pas, les rebuilds sont donc rapides.
COPY front/package.json front/package-lock.json ./
# --ignore-scripts : les scripts de cycle de vie d'une dependance ne
# s'executent pas pendant l'installation. Rien n'en a besoin ici.
RUN npm ci --ignore-scripts

COPY front/ ./
RUN npm run build


# ---------------------------------------------------------------------------
# Etape 2 : image finale. FastAPI sert l'API, le build React et /pingouin.
# ---------------------------------------------------------------------------
FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY back/requirements.txt ./
# --only-binary :all: n'installe que des paquets precompiles : aucun
# script de construction n'est execute. Les versions sont figees dans
# requirements.txt.
RUN pip install --no-cache-dir --only-binary :all: -r requirements.txt

COPY back/ ./back/
COPY pingouin/ ./pingouin/
COPY litha-loader/ ./litha-loader/
COPY --from=front /front/dist ./front/dist

# main.py lit ces chemins : dans l'image l'arborescence n'est pas celle du depot.
ENV FRONT_DIST=/app/front/dist \
    PINGOUIN_DIR=/app/pingouin \
    LITHA_DIR=/app/litha-loader \
    MUSEE_DATA=/app/back/data/musee.json

# On ne tourne pas en root : exigence de base, et bon point pour le defi TPS.
RUN useradd --create-home --uid 10001 musee && chown -R musee:musee /app
USER musee

WORKDIR /app/back
EXPOSE 8000

# Forme shell volontaire : il faut l'expansion de ${PORT}, que l'hebergeur impose.
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}
