<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/flipplay/');
});

Route::get('/{page}', function (string $page) {
    return redirect("/flipplay/{$page}");
})->where('page', '(index|login|register|creator-studio)\.html');
