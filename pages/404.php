<?php 
$choices = [ "what are you doing?", "looking for secrets aren't you?", "nuh uh...", "this isn't my fault is it?", "vro..." ];
$index = rand(0, count($choices) - 1);
?>

<div id="missingError" class="fullscreen container vertical centered">
    <h1>404</h1>
    <div class="subContainer">
        <p><?php echo $choices[$index] ?></p>
    </div>
</div>
