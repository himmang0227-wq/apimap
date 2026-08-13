# 거리잇기

OpenStreetMap Nominatim으로 출발지와 도착지를 검색하고 두 좌표 사이의 직선거리를 계산하는 정적 웹앱입니다.

## Netlify 배포

1. 이 폴더를 GitHub 저장소에 푸시합니다.
2. Netlify에서 **Add new site > Import an existing project**를 선택합니다.
3. GitHub 저장소를 연결합니다.
4. 빌드 설정은 `netlify.toml`에서 자동으로 읽히므로 별도 명령 없이 배포합니다.

## 로컬 실행

별도 패키지 설치 없이 다음 명령으로 Function을 포함해 실행합니다.

```sh
node dev-server.js
```

브라우저에서 표시된 로컬 주소로 접속합니다. HTML 파일만 직접 열면 Netlify Function을 호출할 수 없어 장소 검색은 동작하지 않습니다.

## 거리 기준

표시하는 총거리는 도로 주행거리가 아닌 두 좌표 사이의 대권거리(직선거리)입니다. `지도에서 보기`는 두 위치를 OpenStreetMap 길찾기 화면으로 전달합니다.

검색 데이터는 OpenStreetMap 기여자가 만들었으며 ODbL 라이선스를 따릅니다. 공개 Nominatim 서비스의 요청 제한을 지키기 위해 조회는 버튼/Enter 입력으로만 실행되며 Function에서 요청 간격 제한과 캐시를 적용합니다.
