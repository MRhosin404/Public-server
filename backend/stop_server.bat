@echo off
title Force Stopping Server...
:: সব নোড প্রসেস জোর করে বন্ধ করা
taskkill /F /IM node.exe /T
:: যদি উইন্ডোজের মাধ্যমে কোনো ব্যাকগ্রাউন্ড হোস্ট চলে সেটাও বন্ধ করা
taskkill /F /IM cmd.exe /FI "WINDOWTITLE eq Running Server"
echo.
echo ====================================
echo    SERVER FORCE STOPPED SUCCESSFULLY!
echo ====================================
pause