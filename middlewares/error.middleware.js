const errorMiddleware = (err, req, res, next) => {
    try
    {
        let error= {...err};
        error.message=err.message;
        console.log(err);

       
        if(err.name==='CastError')
        {
            const message=`Resource not found. Invalid: ${err.path}`;
            error=new Error(message);
            error.statusCode=400;
        }
       
        if(err.code===11000)
        {
            const message=`Duplicate field value entered for ${Object.keys(err.keyValue)} field, please use another value`;
            error=new Error(message);
            error.statusCode=400;
        }
      
        if(err.name==='ValidationError')
        {
            const message=Object.values(err.errors).map(value=>value.message).join(', ');
            error=new Error(message);
            error.statusCode=400;
        }
        res.status(error.statusCode || 500).json({
            success:false,
            message:error.message || 'Internal Server Error',
        });
    }
    catch(error)
    {
        next(error);
    }
};
export default errorMiddleware;