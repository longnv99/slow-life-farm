import { locale } from './locale'

const copy = {
  vi:['Ngôn ngữ','Theo thiết bị','Xong','Đóng','Chỉ áp dụng trong phiên này'],
  en:['Language','Use device language','Done','Close','This session only'],
  th:['ภาษา','ตามอุปกรณ์','เสร็จสิ้น','ปิด','ใช้เฉพาะครั้งนี้'],
  ja:['言語','端末に合わせる','完了','閉じる','今回のみ有効です'],
  ko:['언어','기기 설정 사용','완료','닫기','이번에만 적용됩니다'],
  'zh-CN':['语言','跟随设备','完成','关闭','仅本次有效'],
  id:['Bahasa','Ikuti perangkat','Selesai','Tutup','Hanya untuk sesi ini'],
  es:['Idioma','Usar el del dispositivo','Listo','Cerrar','Solo para esta sesión'],
  'pt-BR':['Idioma','Usar o do dispositivo','Concluir','Fechar','Só nesta sessão'],
  fr:['Langue','Langue de l’appareil','Terminé','Fermer','Pour cette session seulement'],
  de:['Sprache','Gerätesprache','Fertig','Schließen','Nur für diese Sitzung'],
} as const
export const picker = () => copy[locale]
