# Airplane Simulation

브라우저에서 조종하는 3D 여객기 시뮬레이터입니다. 인천, 나리타, 푸둥, 파리 샤를 드골, 샌프란시스코 중 출발지와 도착지를 선택할 수 있습니다.

## 실행

GitHub의 **Code → Download ZIP**으로 내려받고 압축을 푼 뒤 루트의 `index.html`을 WebGL을 지원하는 브라우저에서 여세요. 실행 파일에 지도와 소리가 포함되어 있어 별도 설치가 필요 없습니다.

탑승구와 활주로, 낮 또는 밤을 선택하고 노란 유도선을 따라 이동하세요. 전체 조작법은 게임의 **?** 버튼에서 확인할 수 있습니다.

| 키 | 기능 |
| --- | --- |
| W / S | 출력 증가 / 감소 |
| ← / → | 지상 조향 및 비행 중 선회 |
| ↓ / ↑ | 기수 올리기 / 내리기 |
| T / E | 지상 속도 제한 / 추력 증강 |
| Space / X | 지상 제동 / 착륙 후 역추진 |
| C / M | 시점 전환 / 지도 확대 |
| F / H | 항로 보조 / 날개 수평 유지 |

## 소스 수정

Node.js 20 이상에서 저장소 루트에서 다음 명령을 실행하세요.

```sh
npm ci
npm run build
```

`src/main.js`에 비행과 렌더링 로직이 있고 `src/head`에 화면 구성과 스타일이 있습니다. 빌드하면 루트의 `index.html`을 갱신합니다. 항공사진을 교체할 때는 모자이크 여부를 검토한 뒤 `src/reviewed.json`과 `src/verify.cjs`의 해당 해시를 갱신하세요.

## 자료

Three.js의 라이선스는 실행 파일에 포함되어 있습니다. 지형 자료는 Sentinel-2 cloudless 2020 by EOX IT Services GmbH (Modified Copernicus Sentinel data 2020), World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community) 등을 사용했습니다. 자세한 출처는 게임 조작법에서 확인할 수 있습니다. 외부 자료의 권리는 각 권리자에게 있습니다.

게임용으로 공항 배치와 비행 시간을 조정했습니다. 실제 항법이나 비행 훈련용으로 사용할 수 없습니다.
