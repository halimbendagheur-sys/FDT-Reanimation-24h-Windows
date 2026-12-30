================================================================
  FDT Réanimation 24h — Programme Windows 10 / 11
  برنامج متابعة وعلاج مرضى العناية المركزة 24 ساعة
================================================================

الطريقة 1 (الأسرع — بدون بناء): التثبيت المباشر على Windows 10/11
----------------------------------------------------------------
1. افتح التطبيق في متصفح Microsoft Edge أو Google Chrome.
2. اضغط على زر "تثبيت على Windows" (Install) في الشريط العلوي.
3. سيتثبت البرنامج كنافذة مستقلة على سطح المكتب وقائمة ابدأ،
   ويعمل بالكامل بدون إنترنت مع حفظ تلقائي.

الطريقة 2: إنشاء ملف تنفيذي .EXE رسمي (مثبّت + نسخة محمولة Portable)
----------------------------------------------------------------
1. قم بتثبيت Node.js LTS على جهاز Windows من: https://nodejs.org/
2. فك ضغط مجلد المشروع.
3. اضغط مرتين على الملف: BUILD_WINDOWS_EXE.bat
4. عند الانتهاء سيفتح مجلد release\ وبداخله:
   - FDT-Reanimation-24h-1.0.0-x64.exe  (مثبّت Windows 10/11)
   - FDT-Reanimation-24h-Portable-1.0.0.exe (نسخة محمولة تعمل فوراً)

تخزين قاعدة البيانات على القرص الصلب:
----------------------------------------------------------------
- عند التشغيل كبرنامج Windows (.exe)، يحفظ البرنامج تلقائياً:
  C:\FDT\Data.json          (قاعدة الأدوية والولايات والأطباء)
  C:\FDT\FDT_State_30Lits.json (بيانات الأسرة الـ 30)
  C:\FDT\Backups\           (نسخ احتياطية يومية تلقائية)

----------------------------------------------------------------
Méthode 1 (Rapide) : Installation directe sur Windows 10/11
  Ouvrez dans Edge/Chrome et cliquez « Installer sur Windows ».
  Fonctionne 100% hors ligne depuis le menu Démarrer.

Méthode 2 : Générer l'installateur Windows (.EXE + Portable)
  1. Installez Node.js LTS (https://nodejs.org/)
  2. Double-cliquez sur BUILD_WINDOWS_EXE.bat
  3. Récupérez les fichiers .exe dans le dossier release\.
================================================================
