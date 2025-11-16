<?php

require_once "./vendor/autoload.php";

$router = new \Bramus\Router\Router();

// YOU NEED TO DO THIS TO CATCH REQUIRES??????????
function ErrorHandler($errno, $errstr, $errfile, $errline ) {
    throw new ErrorException($errstr, $errno, 0, $errfile, $errline);
}
set_error_handler("ErrorHandler");


$router->all("/(\w+)?", function($target) {
    require "./pages/base.php";
});

$router->get("/page/(\w+)", function($target) {
    try {
        require "./pages/$target.php";
    } catch (Exception $e) {
        require "./pages/404.php";
    }
});

$router->set404(function() {
    header('HTTP/1.1 404 Not Found');
    // ... do something special here
});

$router->run();