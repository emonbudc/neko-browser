FROM lscr.io/linuxserver/chromium:latest
ENV PUID=1000 PGID=1000 TZ=Asia/Dhaka CUSTOM_PORT=3000
ENV CHROME_CLI="--load-extension=/opt/extensions/vwb,/opt/extensions/bdris-balua"
COPY extensions /opt/extensions
EXPOSE 3000
