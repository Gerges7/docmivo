# Laboratory image; deliberately not deployed to public infrastructure.
FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-defusedxml libreoffice-writer libreoffice-calc libreoffice-impress poppler-utils fonts-liberation fonts-dejavu-core util-linux && rm -rf /var/lib/apt/lists/* && groupadd -g 10001 office && useradd -u 10001 -g 10001 -M -s /usr/sbin/nologin office
WORKDIR /app
COPY server.py /app/server.py
USER 10001:10001
ENV PYTHONDONTWRITEBYTECODE=1 PORT=8788
EXPOSE 8788
ENTRYPOINT ["python3","/app/server.py"]
